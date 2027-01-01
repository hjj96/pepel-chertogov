'use strict';
/* Три ворона. Каждый огонёк сгоняет с крыши одну птицу. Огонь
   последней будит дружину, которая так и не вернулась с поля. */
const INN_HOST=478,INN_SWORD=6022,INN_CROW=[[455,95,-1],[586,100,1],[525,139,1]];
const innTavern=LANDS.inn;
// В широком окне над коньком оставляем место третьему ворону.
// Высоту берём от дороги, чтобы прыжок у свечей не качал кадр.
innTavern.focusHeight=()=>{
  const room=Math.max(0,V.h-V.gy-38);
  return clamp(184-V.gy,0,room)*smooth((275-Math.abs(P.x-525))/154);
};
innTavern.softness=[1.11,1.52,1.28,1.1,1];innTavern.soilDepth=33;innTavern.cutPits=true;
KIND.wagon={w:138,h:56,mat:'wood',hp:5,n:28,art:(b,x,y)=>wagon(b,x-61,y)};
innTavern.tables.PLACES.push(['wagon',912,{seed:825}]);
northDecks('inn');
// След на земле остаётся свободным и под целым настилом. На склоне
// верх плитняка вровень с серединой сундука, иначе один угол повиснет.
const INN_TRACK=[
  ...innTavern.tables.CHESTS.map(c=>[c.x,17]),
  ...NORTH.inn.prizes.map(([x,k])=>[x,11,k]),
  [INN_SWORD,12],[531,34]
];
const innClear=(u,w)=>INN_TRACK.every(([x,r])=>Math.abs(x-u)>=r+w);
function innFooting(l,f,b){
  const r=l.r,rock=HUE.rock;
  refill(BUSHES,BUSHES.filter(t=>innClear(t.x,t.w/2)));
  refill(PUDDLES,PUDDLES.filter(([x,w])=>innClear(x,w>>1)));
  for(const [x,a,k] of INN_TRACK){
    const R=rng(x),y=FRONT_UP-l.y[x],left=x-a-R.int(1,3),right=x+a+R.int(1,3);
    f.rect(left,y-12,right-left,12,0);
    // Утопленные в дёрн камни с тёмными швами и мокрым верхним ребром.
    for(let i=left;i<right;){
      const step=R.int(5,11),w=right-i<step+4?right-i:step,h=R.int(3,5),t=R.int(3,5);
      f.rect(i,y,w,h+1,r[1]);f.rect(i,y,w-1,h,mix(r[t],rock[t],.43));
      f.rect(i,y,w-1,1,mix(r[t+1],rock[6],.52));
      f.rect(i,y+h-1,w-2,1,r[2]);
      f.set(i,y+h-2,r[2]);f.set(i+w-2,y,r[3]);
      i+=w;
    }
    // У руды и осколка под нижней гранью остаётся тень в щебне.
    if(k){
      const v=WORLD_UP-l.y[x],h=k==='ore'?5:3;
      b.ellipse(x-1,v,a,h,r[1]);
      for(const d of [-1,1])boulderOf(b,x+d*7,v,8,h,x+d,{moss:0,r});
    }
  }
}
const innSow=innTavern.sow;
innTavern.sow=(R,put,free)=>{
  // Отбираем после посева, чтобы не менять рисунок травы по всему тракту.
  innSow(R,put,free);
  for(const row of TUFTS)refill(row,row.filter(t=>innClear(t.x,6)));
};
/* Лес держит осыпь. Если подрубить его, камни падают уже на тропу. */
function innCover(x,y){
  return LEDGES.find(l=>l.id==='inn-deck1'&&x>=l.x0+4&&x<=l.x1-4&&y>-l.h+4);
}
function innImpact(m){
  const cover=innCover(m.x,ground(m.x));
  if(!cover){m.y=ground(m.x);return false;}
  m.y=-cover.h;
  FX.stone(m.x,m.y,12,78);snd('stone',m.x,.74);kick(0,1.5);
  for(const f of G.foes)if(!f.dead&&!f.boss&&Math.abs(f.x-m.x)<m.r&&!innCover(f.x,f.y))northWound(f,95,{poise:56});
  if(Math.abs(m.x-P.x)<m.r+5&&!innCover(P.x,P.y))
    northDamage('rock',{dmg:m.dmg,x:m.x,stam:22,push:87,unblock:true});
  if(innCover(P.x,P.y)&&!northR().once.shelter){
    northR().once.shelter=true;
    northTell('Старая кровля держит. Пережди здесь следующий обвал.',3.1);
  }
  return true;
}
innTavern.broke=p=>{
  const s=northR();
  if(p.id==='inn-deck1')northTell('Плита не выдержала. Теперь здесь открыто.',3.1);
  if(p.k==='wagon'&&!G.taken.innWagon){G.taken.innWagon=1;gain('oil',2);snd('got');saveGame();}
  if(p.x===6022&&p.k==='bones')innReveal();
  if(p.x===594&&!s.ambush&&!s.once.beer){
    s.once.beer=1;northTell('Халль · «Эту я берег на свадьбу. Ладно. Другая есть».');
    for(let i=0;i<24;i++)part(p.x,p.y-7,rnd(-58,61),rnd(-60,-5),.69,hex('#be8236'),{g:133});
  }
};
function innReveal(){
  if(G.taken.sonToken||G.taken.sonFound)return;
  G.taken.sonFound=1;northChime(2,INN_SWORD);
  northTell('Под костями сверкнул медный оберег с тремя воронами.');saveGame();
}
function innLight(s){
  if(s.ambush||northTaleDone('inn'))return;
  const i=s.lamps||0;
  s.lamps=i+1;(s.flock||(s.flock=[]))[i]=.001;
  northChime(i,557);snd('caw',INN_CROW[i][0]);
  G.taken['track-inn']=1;
  if(i<2){
    northTell(i===0?'Первый ворон сорвался с крыши.':'Двое улетели. За дверью заскреблась сталь.',3.6);
    return;
  }
  s.ambush={age:0,foes:[],wave:0};s.legendT=0;
  snd('creak',525);P.inv=Math.max(P.inv,1.1);northBanner('ТРЕТЬЯ СВЕЧА',1.8);
}
function innHostTalk(s) {
  const t=G.taken,won=northTaleDone('inn'),a=el('div','saga-actions');
  const heard=t.sonTold;t.sonTold=1;
  const text=t.sonHome?'На столе теперь всегда две миски. Одну ставлю Вигу, другую тебе.':
    t.sonToken?'Три медные птицы. Я сам лил их для сына. Скажи, где ты его нашёл.':
    won?'Виг нёс наше знамя. Посмотри под вторым красным стягом на поле. Птиц на его обереге узнаешь.':
    'Если зажечь все три, они примут это за сигнал. Мой Виг жёг последнюю, когда звал дружину. С тех пор ни один оттуда живым не пришёл.';
  if(t.sonToken&&!t.sonHome)a.append(sagaBtn('Вернуть оберег',()=>{
    sagaClose();t.sonHome=t.sonToken;gain('cake',3);t.ironOre=northOre()+2;
    snd('got');northTell('Халль молча повесил оберег у двери. В дорогу дал три лепёшки и две руды.',7);
    northWhisper(INN_HOST,'За Вига');saveGame();
  },'main'));
  if(!s.once.soup)a.append(sagaBtn('Выпить горячего бульона',()=>{
    sagaClose();s.once.soup=true;P.hp=P.chip=maxHp();P.st=maxSt();healEl(P,'ice');snd('heal');
    northWhisper(INN_HOST,'Хватит на двоих');northTell('Халль · «Если загремит, прячься под плитой у первого рва».');
  },'main'));
  if(!won)a.append(sagaBtn('Остаться до темноты',()=>{
    sagaClose();s.sundown=2.6;P.inv=Math.max(P.inv,2.7);snd('hall',525);
    northTell('Халль поджигает фитили. Один за другим.',2.4);
  }));
  a.append(sagaBtn('В путь',sagaClose));
  sagaOpen('refuge-invite',[el('h2','','Халль'),sagaNode('north-status','Три ворона  ·  Корчмарь'),
    sagaNode('north-talk','«'+text+'»'),sagaNode('north-clue',won?
    t.sonHome?'У огня можно передохнуть.':'На Старом тракте, за осадным лагерем, стоит поле мечей.':
    'С наступлением ночи Халль зажжёт все три свечи.'),a]);
  if(!heard)saveGame();
}
function innPrompt(s){
  const t=G.taken;
  if(!s.ambush&&!s.sundown&&northNear(INN_HOST,0,23))return {x:INN_HOST,s:'Халль · Корчмарь',run:()=>innHostTalk(s)};
  if(northNear(INN_SWORD,0,20)&&!t.sonToken&&(t.sonFound||t.sonTold)){
    return {x:INN_SWORD,s:t.sonFound?'Поднять оберег':'Осмотреть кости',run:()=>{
      if(!t.sonFound){
        const p=G.props.find(o=>o.x===INN_SWORD&&o.k==='bones'&&o.s==='ok');
        if(p)smash(p,P.face,1);else innReveal();
      }else{
        t.sonToken=1;northWhisper(INN_SWORD,'Три ворона');snd('got');
        northTell('Царапины на обороте сложились в имя «Виг». Отнеси оберег Халлю.',6);saveGame();
      }
    }};
  }
  return null;
}
function innStep(s,dt,active){
  const x=P.x;
  if(s.flock)for(let i=0;i<s.flock.length;i++)s.flock[i]+=dt;
  if(s.sundown){
    s.sundown=Math.max(0,s.sundown-dt);
    if((s.lamps||0)<3&&s.sundown<2.1-(s.lamps||0)*.86)innLight(s);
  }
  if(s.ambush){
    const a=s.ambush; a.age+=dt;
    const group=[['soldier',381,'Старший ворон'],['torch',668,'Средний ворон'],['spear',525,'Младший ворон']];
    if(a.wave<3&&a.age>.78+a.wave*1.3){
      const [k,u,title]=group[a.wave++];
      const f=sagaCall(k,u,{aware:true,title});
      a.foes.push(f);f.title=title;f.aware=true;f.face=Math.sign(P.x-u)||1;
      f.lo=355;f.hi=744;
      FX.dust(u,10,14,57);snd('knock',u);f.set(k==='soldier'?'rise':'alert');
    }
    if(a.wave===3&&a.foes.every(f=>f.dead)){
      northStory('inn');s.ambush=null;s.sundown=0;s.sunrise=2.9;s.door=0;
    }
  }
  if(s.sunrise)s.sunrise=Math.max(0,s.sunrise-dt);
  if(x>1650&&x<2620&&!s.once.rumble){
    s.once.rumble=1;northTell('Осыпь! Под плитой у первого рва есть укрытие.',4);
  }
  if(x>1790&&x<2590&&active&&(s.toss-=dt)<0){
    const j=(s.rockTurns||0)+1;s.rockTurns=j;
    s.toss=j%3===0?4.7:2.08;
    for(let i=0;i<3;i++){
      const u=rn(x+(i-1)*71+P.vx*.57);
      if(u<1780||u>2610||inPit(u))continue;
      const roof=innCover(u,ground(u));
      northOmen('rock',u,.94+i*.26,19,{dmg:21,scree:true,y:roof?-roof.h:ground(u)});
    }
    snd('rumble',x,.62);
  }
}

/* Те же валуны, трава, клинки и перекладины, что на первой дороге.
   Вдали отдельный ряд приглушён, передний ряд рубится на месте. */
function innRelief(b) {
  const R=rng(5462);
  const Y=x=>WORLD_UP-rn(heightAt(x));
  const stone=HUE.rock.map((c,i)=>mix(mix(c,hex('#2b353b'),.5),hex('#12171c'),.16-.02*i));
  const scrub=HUE.moss.map(c=>mix(c,hex('#232d2c'),.62));
  const wall=[[1672,63,38],[1811,88,108],[1893,137,156],[2054,104,75],[2179,130,148],
    [2260,149,205],[2371,123,110],[2535,120,139],[2591,74,92],[2640,96,47]];
  for(const [x,w,h] of wall){
    const y=Y(x);
    for(let i=0;i<2;i++){
      const a=y-h+i*h*.6;
      boulderOf(b,x+R.int(-11,11),y+23,w,rn(y-a)+12,R.int(1,99),{moss:.17,r:stone,mossy:scrub,n:11,lift:-.4});
    }
  }
  for(let x=1628;x<=2650;x+=R.int(29,88)){
    const y=Y(x);
    boulderOf(b,x,y+14,R.int(38,125),R.int(26,73),R.int(9,340),{moss:.36,r:stone,mossy:scrub,n:6});
    for(let i=0;i<3;i++)boulderOf(b,x+R.int(-43,31),y+4,R.int(14,32),R.int(9,24),R.int(9,340),{moss:.33,r:stone});
  }
  /* Вдоль подошвы осыпи ещё одна полоса щебня, примятая травой. */
  for(let x=1759;x<2647;x+=R.int(8,24)){
    if(nearPit(x,15))continue;
    boulderOf(b,x,Y(x)+3,R.int(14,32),R.int(7,19),R.int(1,111),{moss:.35,mossy:scrub});
  }
  const hub=Y(2663);
  const wood=HUE.wood;
  wheelArt(b,2640,hub-12,16,{dark:1});
  b.path([2627,hub-19,2679,hub-6,2688,hub-9],wood[1],6);
  b.path([2627,hub-20,2679,hub-7,2686,hub-10],wood[5],2);
  bind(b,2650,hub-16);
  const ridge=[hex('#4b4143'),hex('#433636'),hex('#392b29')];
  for(let j=0;j<3;j++){
    const ink=[hex('#594e4d'),hex('#3d3437'),hex('#2d2424')][j];
    const edge=[hex('#896b59'),hex('#786455'),hex('#705646')][j];
    const lo=5437+j*15,hi=6962-j*26;
    const level=x=>Y(x)+rn(Math.min(0,-35+j*14+8*Math.sin(x/47+j*6.7)+9*Math.sin(x/89+j*.71)+vnoise(x/7,j,31)*3)*smooth(clamp(Math.min(x-lo,hi-x)/52,0,1)));
    for(let x=lo;x<=hi;x++){
      const h=level(x),c=mix(ridge[j],ink,vnoise(x/14,j,46)*.54);
      b.line(x,h,x,Y(x)+6,c);b.set(x,h,mix(c,edge,.43));
    }
    for(let x=lo;x<hi;x+=R.int(4+j*2,9+j*4)){
      const y=level(x)+R.int(0,4);
      if(Math.sin(x*.021+j*1.1)>.57)continue;
      const a=x+R.int(-5-j*4,5+j*4),v=y-R.int(8+j*4,16+j*6),k=3+j;
      b.line(x,y,a,v,ink,1+j*.68);b.line(x+1,y-2,a+1,v,edge);
      b.line(a-k,v-1,a+k,v+1,ink,1+j*.65);
      b.line(a,v,a,v-5-j*2,ink,1+j*.63);
      if(R()<.25)b.set(a,v-6-j*2,edge);
    }
  }
}
function innSign(x,y) {
  const cv=made('inn-sign',()=>{
    const b=new Buf(44,71),r=HUE.wood;
    pole(b,12,4,70,6);strut(b,[15,29,32,8],4);
    b.rect(8,5,32,6,r[2]);b.rect(8,5,31,2,r[5]);bind(b,11,7,8);
    for(const a of [22,34]){b.line(a,10,a,20,r[1]);b.set(a,11,r[6]);}
    b.ellipse(28,30,13,14,r[1]);b.ellipse(28,30,12,13,hex('#e8993e'));
    b.ellipse(28,30,11,12,hex('#422619'));
    b.poly([19,35,27,26,29,23,32,23,33,26,37,28,32,28,31,33,27,35],hex('#ebb655'));
    b.set(31,25,INK);b.path([20,34,25,31,28,32],r[3]);b.line(27,34,27,37,r[6]);
    b.line(26,37,29,37,r[5]);
    for(const u of [25,28,31])b.set(u,40,hex('#fde192'));
    b.path([14,34,13,47,10,55],hex('#8f3221'),3);
    b.outline(INK);return b.canvas();
  });
  const a=rn(x)-22,v=rn(y)-70;
  g.drawImage(cv,a,v);
}
// Все три детали фасада рисуются из той же опорной точки, что и сруб.
// Шесть стёкол закрываются попарно. За переплётом видны силуэты гостей.
const INN_PANES=[[-13,7],[-4,8],[6,7]];
function innWindow(q,x,y,t){
  const s=northR(),a=s?.ambush,d=q.side;
  const h=a?rn(13*smooth(clamp((a.age-(d>0?.06:0))/.36,0,1))):0;
  if(h<13){
    const lit=(13-h)/13;
    if(s?.lamps>0&&!northTaleDone('inn')){
      const u=x+rn(Math.sin(t*(d>0?1.38:1.75)+d)*5),v=y+rn(Math.sin(t*2.7+q.x));
      g.save();g.beginPath();
      for(const [k,w] of INN_PANES)for(const z of [-11,1])g.rect(x+k,y+z,w,10);
      g.clip();g.globalAlpha=.72;
      northPixel(u-3,v-8,7,2,'#371d17');northPixel(u-4,v-6,9,7,'#311913');
      northPixel(u-3,v+1,7,2,'#311913');northPixel(u-6,v+3,13,2,'#301913');
      northPixel(u-8,v+5,17,7,'#301913');g.restore();
    }
    const b=.95+.05*Math.sin(t*6+q.x);
    addLight(q.x,q.y,69,'#ec9c4c',.76*lit*b,.19);
  }
  if(!h)return;
  for(const k of [-1,1]){
    const u=x+(k<0?-13:13-h);
    northPixel(u,y-11,h,22,'#251815');
    for(let j=0;j<h;j+=5)northPixel(u+j,y-10,Math.min(4,h-j),20,'#4e3121');
    for(const z of [-8,6]){
      northPixel(u,y+z,h,2,'#774725');
      if(h>=4)northPixel(x+(k<0?-11:10),y+z,2,1,'#b67b40');
    }
    northPixel(u+(k<0?h-1:0),y-11,1,22,'#251815');
  }
}
function innTankard(q,x,y,t){
  const swing=G.calm?0:rn(1.7*Math.sin(t*1.72)+.51*Math.sin(t*.83+.75));
  const u=x+swing,v=y+21-(Math.abs(swing)>1?1:0);
  for(const d of [-8,8]){
    northLine(x+d-1,y,u+d-1,v-11,'#211b19',2);
    northLine(x+d,y,u+d,v-11,'#877766');
    northPixel(x+d-1,y-1,3,2,'#59462f');northPixel(x+d,y-1,1,1,'#d9b670');
  }
  g.drawImage(q.cv,u-16,v-16);
}
function innFlue(q,x,y,t){
  // Сначала дым идёт прямо из жерла. Только над каменным ободом
  // струю подхватывает ветер.
  g.save();
  for(let i=0;i<16;i++){
    const f=(t*.27+i/16)%1,k=rn(f*6+2),h=rn(Math.max(0,f-1/16)*q.r);
    const u=x+rn(f*(15+10*Math.sin(t*1.2-5*f))),v=y-h;
    g.globalAlpha=(.28+.07*Math.sin(f*13+t*2))*(1-f);
    northPixel(u-k,v-k,2*k+1,k+1,'#998777');
    northPixel(u-k+1,v-k-2,2*k-1,k+1,'#a48f78');
  }
  g.restore();
}
function innDraw(s,X,Y,w){
  if(X(525)>-390&&X(525)<w+390){
    const a=s.ambush,t=G.ft;
    const night=clamp(s.sundown?(2.6-s.sundown)*.46:a?a.age*.94:s.sunrise?s.sunrise/2.9:0,0,1);
    const x=X(525),y=Y(0);
    if(night){
      g.globalAlpha=night*.43*clamp((430-Math.abs(P.x-525))/145,0,1);
      northPixel(0,0,w,V.h+1,'#0e1331');g.globalAlpha=1;
    }
    if(a){
      const k=rn(smooth(clamp((a.age-2.6)*2,0,1))*32);
      northPixel(x-16,y-51,k,51,'#190f0c');
      if(k>4){
        northPixel(x-16,y-4,k,4,'#894321');
        addLight(525,-16,48,'#ff9340',.58,.22);
      }
    }else{
      refugeFolk('innHost',INN_HOST,0,P.x<INN_HOST?-1:1);
      if(!G.taken.sonTold&&Math.abs(P.x-INN_HOST)>23){
        const h=y-63+rn(Math.sin(t*3));
        northPixel(X(INN_HOST)-2,h,5,8,'#1c120f');northPixel(X(INN_HOST),h+1,1,4,'#ffe899');northPixel(X(INN_HOST),h+6,1,1,'#ffe899');
      }
    }
    if(G.taken.sonHome){
      northLine(x-14,y-55,x-14,y-44,'#c0984c');
      ringAt(g,x-14,y-42,4,'#ffd69b',1,1);northPixel(x-15,y-44,3,4,'#d3823d');
    }
    for(const [i,[at,h,f]] of INN_CROW.entries()){
      const q=s.flock?.[i]||0;if(q>3.9)continue;
      const p=ravenMood({i:i+2,h},t);
      if(q>0)Object.assign(p,{open:clamp(q*7,0,1),up:Math.cos(q*23),tip:Math.sin(q*23)*41-11,tilt:-19,bob:1,caw:q<.56?1:0});
      const b=s.crowArt||(s.crowArt=new Buf(52,54));b.clear();
      ravenArt(b,26,29,p);b.outline(EDGE);s.crowCV=b.canvas(s.crowCV);
      g.save();g.translate(X(at+f*q*88),Y(-h-52*q-8*q*q));g.scale(f,1);g.drawImage(s.crowCV,-26,-29);g.restore();
    }
  }
  if(X(INN_SWORD)>-35&&X(INN_SWORD)<w+35&&!G.taken.sonToken){
    const x=X(INN_SWORD),y=Y(ground(INN_SWORD)),seen=G.taken.sonFound;
    if(seen){
      ringAt(g,x,y-6,5,'#ffcd72',1,1);northPixel(x-2,y-8,5,4,'#cf7739');
      addLight(INN_SWORD,ground(INN_SWORD)-8,41,'#ffa33d',.87,.2);
    }
    const a=(G.t%2.6);
    if(a<.5){const r=rn(4*Math.sin(a*TAU)),v=y-(seen?13:24);northPixel(x-r,v,2*r+1,1,'#ffeeae');northPixel(x,v-r,1,2*r+1,'#fffada');}
  }
}


function innBoulder(x,y,u,n) {
  const b=made('inn-rock'+n,()=>{
    const k=new Buf(44,40);
    boulderOf(k,22,32,31+n,25+n*2,88+n*19,{n:8,moss:.11,sink:5});
    k.outline(EDGE);
    return k.canvas();
  });
  const drift=rn((1-u)*(n-1)*21);
  for(let i=0;i<5;i++){
    const a=20+i*11+rn(4*Math.sin(u*19+i));
    const offset=rn(7*Math.cos(a+i)+5*(i%2?1:-1));
    northPixel(x+offset+drift,y-a,i%3+2,i%4+2,i%2?'#746652':'#93836b');
  }
  g.drawImage(b,rn(x-22+drift),rn(y-20));
}
