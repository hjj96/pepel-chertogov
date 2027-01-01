'use strict';
/* Грозовая линия. У каждой мачты своя цепь. Заземлённая отводит
   ближайший разряд, у незамкнутой медь гудит, но всё ещё опасна. */
const WIRE_NAMES=['Западный рог','Сторожевая мачта','Разбитый зубец','Медный венец'];
const wireOn=i=>i===1?northTaleDone('storm'):!!G.taken['wire'+i];
const wireCount=()=>STORM.rods.reduce((a,x,i)=>a+Number(wireOn(i)),0);
function wireStart(s){
  Object.assign(s,{sheet:0,gust:0,burns:[],turn:0,wheelAngle:0,wheelRate:0,keeper:postKeeper(),
    rods:STORM.rods.map((x,i)=>({x,i,hot:0})),storm:1.55});
}
function wireSound(i,x){
  snd('chain',x,.51);
  snd(['gem2','gem1','glint','hall'][i],x,.76);
}
function wireJoin(s,j){
  const q=s.rods[j],x=q.x;
  if(wireOn(j)||q.pending)return;
  // Если у ног уже светится знак, не складывать два попадания.
  for(const z of s.marks)if(!z.done&&!z.src&&Math.abs(z.x-x)<74){z.done=true;z.hushed=true;}
  q.pending=true;q.lift=0;
  if(j===1)G.taken['track-storm']=1;
  s.storm=3.65;
  wireSound(j,x);
  northOmen('storm',x,1.76,18,{dmg:23,terrain:true,mast:j});
  northTell('Цепь закреплена. Отойди от мачты до вспышки!',1.7);
}
function wireCheck(s,m){
  const q=s.rods[m.mast];
  if(q){
    q.hot=1.5;
    if(m.terrain&&q.pending){
      q.pending=false;
      if(q.i===1)northStory('storm');
      else{
        G.taken['wire'+q.i]=1;
        if(!G.taken['track-storm'])G.taken['track-storm']=1;
        wireSound(q.i,q.x);
        northTell(WIRE_NAMES[q.i]+' отводит молнии. В цепи '+wireCount()+' из 4.',4);
      }
      if(wireCount()===4){
        northTell('Все четыре мачты отозвались. Над заставой закрутилось медное колесо.',6);
        snd('skyHorn',q.x,.8);
      }
      saveGame();
    }
  }
  s.sheet=G.calm?0:.29;
  if(m.grounding){
    snd('tapIron',m.x,.83);
    FX.sparks(m.x,m.y-13,1,7);return true;
  }
  if(m.x<STORM.start){
    s.burns.push({x:m.x,y:m.y,t:0,r:m.r});
    if(s.burns.length>7)s.burns.shift();
    // Железо отводит, бочки, хворост и глиняные сосуды трескаются.
    for(const p of G.props)if(p.s==='ok'&&!p.K.heroOnly&&Math.abs(p.y-m.y)<44&&
      Math.abs(p.x-m.x)<m.r+p.w*.4&&['wood','clay','cloth','bone'].includes(p.K.mat))
      batter(p,p.x<m.x?-1:1,2.4,{foe:true,blast:true,x:p.x,y:p.y-11});
  }
  return false;
}
// Мать поёт четыре ноты. На линии их повторяет медь, в гнезде
// к ним прибавляются три низких звука из-под старой чешуи.
const NEST_NOTES=[62,65,69,67,53,52,50];
for(const [i,n] of NEST_NOTES.entries()){
  SFX['nestTone'+i]=(v,p,a)=>{
    const f=M(n),low=i>=4;
    a.o({f,f2:f*.997,a:low?.098:.014,d:low?1.38:.83,v:.15*v,pan:p,echo:.16});
    a.o({w:'sine',f:f*(low?1.505:2.012),d:low?.89:.39,a:.026,v:.053*v,pan:p});
    if(low)a.n({f:430,f2:220,q:6,a:.16,d:.47,v:.03*v,pan:p});
    else a.o({f:3.98*f,d:.15,v:.018*v,pan:p});
  };
}
function wireTune(s,atNest){
  s.tune={nest:atNest,age:0,next:0};
}
function wireMelody(s,dt){
  const q=s.tune;
  if(!q)return;
  q.age+=dt;
  const n=q.nest?7:4;
  while(q.next<n&&q.age>=wireBeat(q.next)){
    const i=q.next++;
    const x=q.nest?W.north.tokens[i].x:STORM.bell;
    snd('nestTone'+i,x,i===3?.43:.77);
  }
  if(q.next===n&&q.age>wireBeat(n-1)+1.4)s.tune=null;
}
const wireBeat=i=>i*.365+(i>3?.39:0)+(i===6?.19:0);
function wireBeatLight(q,i){
  if(!q||i>=q.next)return 0;
  return clamp(1-(q.age-wireBeat(i))/.73,0,1);
}
function wireCallWyrm(s){
  s.shed=6.6;
  wireTune(s,true);
  later(2.62,()=>{if(northR()===s){snd('growlB',STORM.scale-52,.74);s.sheet=G.calm?0:.28;}});
}
function wireVoice(s){
  const T=G.taken,n=wireCount();
  if(n<4){
    const missing=WIRE_NAMES.filter((a,i)=>!wireOn(i));
    snd('tapIron',STORM.bell);
    northTell('Колесо заело. До него не доходит ток. '+(missing.length===1?'Молчит '+missing[0].toLowerCase()+'.':'Проверь мачты. Ещё не подключено '+missing.length+' из 4.'),5.5);return;
  }
  const first=!T.stormVoice;
  T.stormVoice=1;s.turn=5.1;
  if(first)s.copper=0;
  wireTune(s,false);
  if(first){
    T.offerings=northRelics()+1;snd('got',STORM.bell);saveGame();
    northTell('Медный стриж понёс песню к Вигдис. Первая молния, возвращённая Хлоррити в каждом бою, ударит дважды.',8);
  }else northTell(T.skyReply?'Стриж на жердочке повторил четвёртую ноту. Чуть тише остальных.':'Ветер запомнил напев. На востоке кто-то ему отвечает.',4.4);
}
function wireKeeper(s,msg){
  const t=G.taken,n=wireCount(),ready=n===4;
  const text=msg||(t.skyReply?'Узнаю ленту. Дочка носила её в косе. А стриж с тех пор поёт двумя голосами.':t.stormVoice?'Знаешь, чей был второй голос? Моя дочь пела это стрижам, когда они ещё помещались в ладони.':
    ready?'Слушай. Лес дрожит, а ветра нет. Скорее поверни колесо на восточном краю настила.':
    t.skyInk?'Вигдис пишет, что у неё появился почтальон с мечом. Не ты ли это? Поможешь и мне с посылкой?':
    'Вигдис на Осколках неба ждёт весточки. А какой стриж долетит сквозь грозу? Разве что медный. Наладь мне линию, рыцарь.');
  const q=[el('h2','','Торхильд'),sagaNode('north-summary','Смотрительница заставы · '+n+' из 4 мачт'),sagaNode('',text)];
  if(!t.stormVoice)q.push(sagaBtn('Как наладить линию?',()=>wireKeeper(s,ready?'Правее меня — медное колесо. Дай ему один оборот, и Вигдис услышит нашу колыбельную.':
    'Зацепи цепь у подножия каждой мачты. Пока та гудит, отступи. Когда остынет, подойди поближе. У синей меди разряд уйдёт мимо тебя.')));
  q.push(sagaBtn('Зачем держать клинок над головой?',()=>wireKeeper(s,'За миг до удара две искры у ног сойдутся. Когда между ними останется ладонь, прыгни и руби в воздухе. Тогда гром обернётся против хозяина.')));
  q.push(sagaBtn('О гнезде',()=>wireKeeper(s,t.stormVoice&&t.stormShed?
    'Под семью плашками тихонько напой наши четыре ноты. Если в ответ услышишь ещё три, посмотри на небо.':
    'За вторым обрывом между каменными рёбрами лежит старая чешуя. Видел её размер? А ведь змей тогда был с жеребёнка.')));
  if(t.stormVoice&&!t.skyReply)q.push(sagaBtn('Вигдис услышала?',()=>wireKeeper(s,'Дочка всегда поёт тише на четвёртой ноте. На почте передай ей, что я всё слышала.')));
  q.push(sagaBtn('Проститься',sagaClose));
  sagaOpen('north-vow',q,'play');
}
function wirePrompt(s){
  for(const q of s.rods){
    if(!northNear(q.x,0,20))continue;
    if(q.pending)return {x:q.x,s:'Цепь под током',run:()=>northTell('Отойди от мачты!',1.3)};
    if(!wireOn(q.i))return {x:q.x,s:'Заземлить мачту',run:()=>wireJoin(s,q.i)};
    return {x:q.x,s:'Осмотреть цепь',run:()=>{
      wireSound(q.i,q.x);
      northTell(WIRE_NAMES[q.i]+' · '+wireCount()+' из 4. Здесь гром уходит в камень.',3.7);
    }};
  }
  if(!G.taken.stormShed&&northNear(STORM.scale,0,20))return {x:STORM.scale,s:'Осмотреть чешую',run:()=>northTell('По гребню бежит синяя жилка. Внутри что-то стучит в такт грому.',4.5)};
  if(G.taken.stormShed&&G.taken.stormVoice&&!(s.shed>0)&&northNear(STORM.scale,0,23)){
    return {x:STORM.scale,s:'Напеть колыбельную',run:()=>{
      wireCallWyrm(s);
      northTell('Четыре ноты ты слышал на заставе. Три последних доносятся из-за туч.',5.3);
    }};
  }
  if(northNear(STORM.bell,STORM.loft,21))return {x:STORM.bell,s:'Повернуть колесо',run:()=>wireVoice(s)};
  if(northNear(STORM.perch,STORM.loft,28))return {x:STORM.perch+s.keeper.offset,s:'Торхильд',run:()=>wireKeeper(s)};
  return null;
}
function wireCall(s,x){
  const q=s.rods.find(q=>Math.abs(q.x-x)<88&&wireOn(q.i));
  if(q){
    northOmen('storm',q.x,1.29,11,{dmg:0,mast:q.i,grounding:true});
    s.storm=3.95;return;
  }
  const trial=x<575;
  let a=brink(x+clamp(P.vx*.34,-41,41),24);
  if(x>1935)a=Math.min(a,2300);
  const target=(X,d,r,hit)=>{
    const rod=s.rods.find(q=>Math.abs(q.x-X)<20);
    const u=rod?rod.x:X;
    if(s.marks.some(z=>!z.done&&Math.abs(u-z.x)<39))return;
    if(rod&&wireOn(rod.i))return;
    northOmen('storm',u,d,r,{mast:rod?.i,dmg:hit});
  };
  if(!s.once.firstFlash&&x<510&&!wireOn(0)){
    s.once.firstFlash=true;
    target(STORM.rods[0],1.53,18,18);
  }else target(a,trial?1.34:1.09,18,23);
  if(x>1560&&!nearPit(x,118)){
    const j=clamp(brink(a+(Math.cos(s.time)>0?65:-65),25),1590,2326);
    if(Math.abs(j-a)>45)target(j,1.55,15,19);
  }
  snd('glint',a,.86);
  s.storm=x<890?3.92:x<1690?3.17:2.86;
}
function wireStep(s,dt,active){
  postWelcome(s,dt,STORM.perch,STORM.loft);
  brassStep(s,dt);
  const x=P.x;
  wireMelody(s,dt);
  if(s.shed>0){s.shed-=dt;if(s.shed<=0)s.distant=null;}
  s.sheet=Math.max(0,s.sheet-dt*3.1);s.turn=Math.max(0,s.turn-dt);
  // Вращение продолжается от текущего положения спиц даже при
  // повторном вызове. Ручной толчок затихает до скорости холостого хода.
  const rate=(G.calm?0:G.taken.stormVoice?1.41:.13)+2.7*smooth(s.turn/.95);
  s.wheelRate=lerp(s.wheelRate,rate,1-Math.exp(-8*dt));
  s.wheelAngle=(s.wheelAngle+dt*s.wheelRate)%TAU;
  for(const q of s.rods){
    if(q.pending)q.lift=Math.min(1,q.lift+dt/.28);
    q.hot=Math.max(0,q.hot-dt);
  }
  for(const a of s.burns)a.t+=dt;
  if(s.burns[0]?.t>9)s.burns.shift();
  const outside=active&&x>341&&x<2338&&(x<1112||x>1566)&&P.state!=='ladder'&&!G.inBoss;
  thunderCloud(s,dt);
  const prev=s.gust,t=(s.time+1.6)%7.8;
  const wind=outside&&!nearPit(x,78)&&x>520&&!s.rods.some(q=>wireOn(q.i)&&Math.abs(q.x-x)<78);
  const scale=wind?smooth((t-4.1)/1.34)*(1-smooth((t-5.8)/1.2)):0;
  s.gust=lerp(prev,scale,Math.min(1,dt*9));
  if(prev<.1&&s.gust>=.1)snd('passGust',x+55,.76);
  if(wind&&s.gust>.44&&P.state==='move'&&!P.air&&!P.drag&&P.inv<=0){
    // Разносит по плато, но у кромки порыв гаснет. Прыжок остаётся
    // таким же, как на соседних Осколках неба.
    P.vx-=dt*718*s.gust;
    if(prev<.86&&s.gust>=.86){
      P.vx=Math.min(-61,P.vx-62);
      FX.dust(P.x+6,4,5);snd('passGust',x+28,.5);
    }
  }
  if(!outside||nearPit(x,44)||P.y>ground(x)+9){s.storm=Math.max(s.storm,1.41);return;}
  if(s.rods.some(q=>q.pending))return;
  s.storm-=dt;
  if(s.storm<=0)wireCall(s,x);
}
/* На мокром камне сначала расходятся две жилы. Бегунки из бирюзы
   сходятся в момент удара. Контур остаётся виден даже при тихом свете. */
function wireBolt(x,y,v,seed,alpha,k=1){
  const n=Math.max(2,Math.ceil(Math.abs(y-v)/11)),r=rng(seed);
  const pts=[[x,y]],branches=[];
  let dx=0;
  for(let i=1;i<=n;i++){
    const u=i/n;dx=clamp(dx*.57+r.range(-9,9),-19,19);
    const a=rn(x+dx*smooth(u*5)),b=rn(lerp(y,v,u));
    pts.push([a,b]);
    if(i>2&&i<n-1&&r()<.32){
      const d=r()<.5?1:-1,z=a+d*r.int(9,19),h=r.int(6,23);
      branches.push([a,b,z,b+h,z+d*6,b+h-2,z+d*r.int(11,21),b+h+8]);
    }
  }
  g.save();
  g.globalAlpha=.6*alpha;
  for(const p of branches)for(let j=0;j<6;j+=2)northLine(p[j],p[j+1],p[j+2],p[j+3],'#99dcff');
  for(const [w,c,a] of [[7,'#406fde',.33],[3,'#7bc6fd',.97],[1,'#ffffed',1]]){
    if(w>3&&k<.8)continue;
    g.globalAlpha=a*alpha;
    for(let i=1;i<pts.length;i++){
      const [x0,y0]=pts[i-1],[x1,y1]=pts[i],m=w>>1;
      northLine(x0-m,y0-m,x1-m,y1-m,c,w);
    }
  }
  g.restore();
}
function wireMark(m,X,Y){
  const s=northR(),x=X(m.x),y=Y(m.y),q=s.rods[m.mast],r=m.r,u=clamp(m.t/m.delay,0,1);
  if(m.hushed||m.safe)return;
  if(m.chain){thunderLink(m,x,y);if(m.earth)return;}
  const seed=rn(m.x)+rn(m.delay*60),t=G.calm?0:G.ft;
  const apex=m.reflectedY!=null?Y(m.reflectedY):q?y-STORM.high[q.i]-20:y;
  g.save();
  if(!m.done){
    const c=m.grounding?'#80dac0':u>.85?'#ffebaf':'#86daf5';
    if(!m.grounding){
      g.globalAlpha=.23+.28*u;
      northPixel(x-r,y-4,r*2+1,6,'#609aff');
      g.globalAlpha=1;
      for(const d of [-1,1]){
        const a=x+d*(r+2),tip=rn(x+d*(r+4)*(1-u));
        northLine(a,y-1,a-3*d,y-7,'#152c50',3);northLine(a-1,y-2,a-1-3*d,y-8,c,2);
        northLine(x,y-2,a,y-2,'#34559d',2);northLine(x,y-3,a,y-3,c);
        northPixel(tip-2,y-6,5,4,'#274b7d');northPixel(tip-1,y-6,3,3,'#fffada');
        for(let i=0;i<6;i++){
          const k=(i*.172+t*.94)%1;
          const z=rn(x+d*((1-k)*r*(.15+.81*hash2(i,seed,24))+2));
          g.globalAlpha=.95*(1-k);
          northPixel(z,y-6-k*(22+19*u),1,i%3+1,c);
        }
        g.globalAlpha=1;
      }
    }
    if(!q){
      const top=y-64;
      for(const d of [-1,1]){
        const v=top+rn(8*u),u1=x+d*(rn((1-u)*16)+2);
        northLine(u1,v,u1+d*4,v-3,'#162648',3);
        northLine(u1,v,u1+d*4,v-3,'#b4ecff',2);
        northPixel(u1,v-1,2,2,u>.78?'#ffe9a7':'#6ec0ff');
      }
    }
    const a=apex-(q?0:7);
    for(let j=0;j<15;j++){
      const k=(j*.067+t*.7)%1,x0=x+rn(4*Math.sin(j+u*6+Math.PI*k));
      g.globalAlpha=clamp(.17+u*.88-k*.44,.2,.91);
      northPixel(x0,a-1-k*109,1,1+rn(k*2),c);
    }
    g.globalAlpha=1;
    if(!G.calm)glowAt(g,x,a,24+rn(u*33),'89,167,254',.21+u*.39);
    if(u>.67)wireBolt(x,a,a-rn(14+32*(u-.67)*3),seed+rn(t*8),.47+.4*u,.61);
  }else{
    const age=m.t-m.delay,u=clamp(1-age/.34,0,1),K=G.calm?0:rn(age*13);
    if(u>.11){
      wireBolt(m.reflectedX!=null?X(m.reflectedX):x,apex,-6,seed+K,Math.min(1,u*1.7),u);
      if(q&&!m.grounding&&m.reflectedY==null)wireBolt(x,apex,y-3,seed+13+K,u,.42);
    }
    if(!m.grounding&&m.reflectedY==null){
      for(const d of [-1,1])for(let i=0;i<3;i++){
        const a=x+d*rn((1-u)*(i+1)*11),b=y-3-rn((i+1)*3*(1-u));
        g.globalAlpha=u*.9;
        northLine(a,b,a+d*5,b-1,i===1?'#afecff':'#759bef');
      }
    }
  }
  g.restore();
}
function wireDraw(s,X,Y,w){
  const t=G.calm?0:G.ft;
  g.save();
  for(const q of s.rods){
    const x=X(q.x),y=Y(ground(q.x));
    if(x<-54||x>w+54)continue;
    const active=wireOn(q.i),Y0=y-STORM.high[q.i]+2;
    const c=q.pending?'#ffe89f':active?'#a6f9f2':'#aa713c';
    const pulse=q.hot>0?.6:.15+.08*Math.cos(t*2.83);
    northPixel(x-2,Y0-2,5,5,c);northPixel(x-1,Y0-1,2,2,'#f8faca');
    if(q.pending||active){
      northPixel(x-4,Y0,9,1,c);northPixel(x,Y0-4,1,9,c);
      if(!G.calm)glowAt(g,x,Y0,35,'91,235,255',q.pending?.56:pulse+.21);
      addLight(q.x,ground(q.x)-STORM.high[q.i]+2,50,'#83deff',pulse+.26,.25);
    }
    // Нижний конец на скобе. Десять шагов цепи общей длиной 31
    // распрямляются по очереди от цоколя до верхнего крюка.
    const lift=active?1:q.pending?smooth(q.lift):0,f=lift===1;
    let u=x-11,z=y-4;
    for(let j=0;j<11;j++){
      const X0=rn(u),v=rn(z);
      northPixel(X0-2,v-2,5,5,'#121b27');
      northPixel(X0-1,v-1,3,4,f?'#2a7380':'#73503a');
      northPixel(X0-1,v-1,j%2?2:1,2,f?c:'#d69a58');
      const a=(1-lift)*(1-smooth((j-1)/5))*Math.PI/2;
      u+=3.1*Math.sin(a);z-=3.1*Math.cos(a);
    }
    if(q.hot>0){
      g.globalAlpha=Math.min(1,q.hot)*.76;
      const j=rn(q.hot*7);
      wireBolt(x,Y0,y-3,481+q.i+j,.47,.3);
      g.globalAlpha=1;
    }
  }
  for(const q of s.burns){
    const x=X(q.x),y=Y(q.y);if(x<-30||x>w+30)continue;
    g.globalAlpha=clamp(1-q.t/9,0,1);
    for(let i=0;i<26;i++){
      const k=hash2(i,q.x,137),u=rn((k-.5)*q.r*2.22);
      northPixel(x+u,y-(i%3),2,1,q.t<k*.87?'#9ae6ff':'#0e1221');
    }
    g.globalAlpha=1;
  }
  if(s.gust>.01&&!G.calm){
    const y=Y(ground(P.x));
    for(let j=0;j<21;j++){
      const k=hash2(j,1,582),x=w+32-(j*73+t*(173+k*154))%(w+56);
      const v=y-11-rn(172*k)+rn(Math.sin(j+t*5)*4);
      g.globalAlpha=(.28+.3*k)*s.gust;
      northLine(x,v,x+rn(8+k*14),v-1,'#c1d9e8');
    }
    g.globalAlpha=1;
  }
  const vx=X(STORM.bell),vy=Y(-STORM.loft);
  for(let i=0;i<4;i++){
    const x=vx-12+i*8,c=!s.tune?.nest&&wireBeatLight(s.tune,i)>.34?'#fff4bf':wireOn(i)?'#8df8ff':'#ba7636';
    northPixel(x-3,vy-21,6,6,'#2c221b');northPixel(x-2,vy-20,4,4,c);northPixel(x-1,vy-20,2,1,'#ffecb6');
  }
  if(s.turn>0){
    for(let i=0;i<4;i++){
      const u=1-(s.turn+.23*i)%1;
      g.globalAlpha=1-u;
      ringAt(g,vx,vy-43,rn(14+52*u),'#f4cb70',.72*(1-u),.67);
    }
  }
  g.restore();
}

function wirePlate(b,x,y){
  const r=STORM.slate,c=STORM.copper;
  for(let i=0;i<4;i++){
    const u=x+[-9,9,0,1][i],v=y-[14,14,25,11][i],h=i===2?15:11;
    const p=[u-8,v+4,u-7,v-3,u,v-h,u+7,v-4,u+9,v+3,u+1,v+11,u-7,v+8];
    b.poly(p,(a,j)=>{
      const s=(a-u)*.3+Math.abs(v-j)*.12;
      return (i===2?c:r)[clamp(rn(4-Math.abs(s-1)+vnoise(a/3,j/6,239)),1,6)];
    });
    b.path([...p,p[0],p[1]],r[0]);b.line(u,v-h+1,u+1,v+6,i===2?c[6]:r[5]);
  }
  b.path([x+1,y-40,x-2,y-31,x+4,y-27,x,y-19],c[7]);
  b.rect(x-12,y-4,25,5,r[1]);b.rect(x-10,y-4,21,2,r[4]);
}
function wireScaleLive(p,x,y){
  const k=G.calm?2:rn(3*Math.abs(Math.sin(G.ft*3)));
  northPixel(x-1-k,y-28,3+2*k,1,'#c6f4f2');
  northPixel(x,y-29-k,1,3+2*k,'#fbfff7');
  addLight(p.x,p.y-29,36,'#6ecbe8',.53,.22);
}
function wireShadow(s,ex,w,gy){
  const t=6.6-s.shed,u=clamp(t/6.6,0,1);
  // Один настоящий пролёт той же породы, что у всадника.
  // Дальний змей движется тише и исчезает в нижнем море.
  const a=s.distant||(s.distant=new Skywyrm(270,132,1.22));
  if(!a.cv||Math.abs(s.seen-t)>.071){
    s.seen=t;
    Object.assign(a.o,{x:211,y:59,t:t*1.52,n:14,len:20,rise:9,far:1.55,
      hd:.18*Math.cos(4.5*t)-.22*Math.sin(6*u),roll:.19*Math.cos(t*2.7),
      lid:.94,jaw:.066+.73*smooth((u-.29)/.11)*smooth((.61-u)/.15),amp:1.28});
    a.frame();
    a.b.map(c=>mix(c,STORM.sea[4],.41));
    a.cv=a.b.canvas(a.cv);
  }
  const x=rn((STORM.scale-ex-w*.5)*.49+w*.5+(u-.5)*(w+232)-134);
  const y=gy-rn(99+74*Math.sin(u*Math.PI)+9*Math.sin(t*2));
  g.save();
  g.globalAlpha=smooth(u/.15)*smooth((1-u)/.2)*(G.calm?.52:.83);
  g.drawImage(a.cv,x,y);
  g.restore();
}
(function wireShed(){
  KIND.shedPlate={w:37,h:40,box:17,hp:2,n:14,mat:'stone',heroOnly:true,art:wirePlate,live:wireScaleLive};
  const d=LANDS.storm;
  d.tables.PLACES.push(['shedPlate',STORM.scale,{once:'stormShed',seed:714}]);
  d.broke=p=>{
    if(p.k!=='shedPlate'||G.taken.stormShed)return;
    const s=northR();
    G.taken.stormShed=1;wireCallWyrm(s);s.storm=7.5;
    G.taken.offerings=northRelics()+1;
    snd('rumble',p.x);northWhisper(p.x,'Дар ворону');
    FX.embers(p.x,p.y-16,16,46);
    saveGame();
  };
})();
