'use strict';
/* Десять отрядов по двадцать человек. Между ними действуют живые
   снаряды, и рога не ждут, пока кончится рукопашная. */
const FORD_RANKS=[
  // Имя, пятёрка, шаг, залпы, таран, высадка
  ['За первыми щитами','дддкд',1.18,0],
  ['Огненное оперение','дкддл',1.03,7.8],
  ['Волчья голова','шдкдд',.93,0,6],
  ['Лес копий','кддкш',1.02,6.6],
  ['Смоляные факелы','дфддк',.91,8.5,10],
  ['Нос на отмели','шдткд',.97,0,0,1],
  ['Вторая высадка','ддлкд',.91,6.9,0,1],
  ['Багряные плащи','дткшд',.93,0,5],
  ['Последние вёсла','фкдшд',.89,6.1,0,1],
  ['Личная стража','шкдтд',.87,6.8,11]
];
SFX.fordCall=(v,p,a)=>{
  a.n({f:465,type:'bandpass',f2:87,q:3.3,v:v*.11,d:1.04,pan:p,echo:.38});
  for(const [f,d,l] of [[109,.76,0],[146,2.1,.4]]){
    const c={w:'sawtooth',v:.17*v,a:.13,d,dl:l,lp:540,trem:4.7,pan:p,echo:.46};
    a.o({...c,f:f*.85,f2:f,ft:.17});
    a.o({...c,w:'triangle',v:v*.083,f:f*1.93,f2:f*2.013,ft:.26,dl:l+.06});
    a.o({...c,w:'sine',v:v*.076,f:f*3,f2:f*3.02,dl:l+.12});
  }
};
function fordRally(){
  if(G.mode==='saga')sagaClose();
  const s=northR();
  if(s.battle?.active||G.inBoss||P.state==='die')return;
  s.battle={active:true,ford:true,replay:!!G.taken.fordHeld,limit:FORD_RANKS.length,
    clock:0,rest:true,next:1.6,n:0,count:0,slain:0,total:0,
    attack:4.2,ram:null,cracked:0,crushed:0,
    weather:[],boat:0,deck:[],bandage:0,rings:0,
    chant:2,missile:0,arrived:new Set()};
  s.legendT=0;
  fordReady(s);
  snd('fordCall');snd('rumble');AU.music('boss');P.inv=1.65;
  P.face=1;
  strollTo(FORD.camp,()=>{pSet('move');P.face=1;});
  northBanner('ЗА ПЕРЕПРАВУ',1.92);
  for(const r of RAVENS)if(r.x0<401)r.fright=1;
}
function fordCallRank(b){
  const [name,ranks,pace,rain,ram,land]=FORD_RANKS[b.n++];
  Object.assign(b,{name,pace,rain,land:!!land,rest:false,count:0,spawn:0,
    ramAt:ram||0,rainAt:rain?b.clock+3.26:0,rankStart:b.clock,
    set:Array.from({length:20},(_,i)=>ranks[(i+(b.n+1)*Math.floor(i/5))%5])});
  if(b.n===6){b.boat=.001;b.spawn=3;snd('rumble');}
  fordAid(northR(),b);
  if(b.n>1){snd('hall',625,.58);FX.ring(P.x,P.y-17,30,'#f2df9c',.35);}
}
function fordSoldier(b,k,live){
  const i=b.count,ship=b.land&&(i%4!==2||b.n===6&&i<6);
  // Головы противника сначала видны за пролётом ворот.
  // В промежутке между двумя бойцами должен помещаться щит.
  const x=ship?fordGangway(b,i):770;
  if(live.some(f=>!f.dead&&Math.abs(f.x-x)<23&&Math.abs(f.y-ground(x))<37))return false;
  const who={д:'soldier',ш:'soldier',к:'spear',л:'bow',ф:'torch',т:'axe'}[k];
  const options={waveUnit:true,face:-1,sight:740,aware:true,noLoot:true,
    hpMax:({ш:24,т:32,ф:16,л:12,к:16}[k]||13)+(b.n>=8?3:0),souls:4,poiseMax:k==='т'?12:5,
    green:true,helm:k==='ш',speed:(k==='т'?54:66)+((i*3+b.n)%12),whole:true,
    noname:true,lo:244,hi:775,home:486,bar:0,morale:1,fordTroop:true};
  const u=sagaCall(who,x,options);
  u.cool=.47+(i%3)*.26;u.y=ground(x);
  u.set('chase');u.aware=true;
  // Быстрина сбивает разбег. Индивидуальный приём бойца остаётся
  // прежним, на суше он снова наносит полный урон.
  const strike=u.attackTick.bind(u);
  u.attackTick=a=>{
    if(!wetAt(u.x))return strike(a);
    const strength=who==='axe'?.84:who==='spear'?.64:.58;
    strike({...a,dmg:a.dmg*strength,stam:rn(a.stam*.78),dash:a.dash&&[a.dash[0],a.dash[1],a.dash[2]*.74]});
  };
  const c=FORD.red;
  if(u.L.cape||k==='ш')u.L={...u.L,cape:[c[1],c[2],c[3]],capeW:4};
  if(ship){
    // Десант сходит с двух концов борта и спрыгивает в воду.
    u.alt=29;u.vz=37+i%3*17;u.face=Math.sign(P.x-u.x)||1;
    u.vx=u.face*36;u.cool+=.4;
    b.deck.push({x,u});
  }
  b.count++;b.total++;
  return true;
}
function fordAfter(b){
  b.rest=true;b.next=2.2;
  const medics=northR().force.healers.length;
  P.hp=P.chip=Math.min(P.hp+maxHp()*(.09+.018*medics),maxHp());P.st=maxSt();
  if(b.n%3===0)P.flasks=Math.min(flaskMax(),P.flasks+1);
  FX.ring(P.x,P.y-19,32,'#d7e9ae',.36);snd('heal',P.x,.56);
  if(b.n!==b.limit)return;
  b.active=false;const T=G.taken;
  if(!T.fordHeld){T.fordHeld=1;gain('embers',820);}
  T.fordCount=b.slain;
  T.fordLads=[...b.arrived];T.fordSiege=b.cracked;T.fordRouted=b.crushed;
  northBanner('БРОД УДЕРЖАН',3);
  b.ram=null;b.weather=[];
  snd('win');AU.music('calm');saveGame();
}
function fordClash(b,dt){
  const s=northR(),live=G.foes.filter(f=>f.waveUnit&&!f.dead);
  b.clock+=dt;b.next-=dt;
  if(b.boat>0)fordLand(b,dt);
  fordSiegeStep(b,dt,live);
  fordFriendStep(s,b,dt,live);
  if(b.rest){if(b.next<=0&&P.state!=='stroll')fordCallRank(b);return;}
  if(b.ramAt&&b.count>=b.ramAt){b.ramAt=0;fordRam(b);}
  if(b.rainAt&&b.clock>=b.rainAt&&!b.ram&&b.count<18){
    fordRain(b);b.rainAt=b.clock+b.rain;
  }
  for(const t of b.deck){
    if(t.u.dead)t.out=true;
    else if(t.u.alt<=0){plashAt(t.u.x,1.8);snd('splash',t.u.x,.48);t.out=true;}
  }
  b.deck=b.deck.filter(t=>!t.out);
  if(b.count<20&&live.length<6&&(b.spawn-=dt)<=0){
    if(fordSoldier(b,b.set[b.count],live)){
      // Пятёрка движется вместе. После последнего в строю есть
      // короткая передышка, чтобы успеть сделать глоток.
      const stagger=[.89,1.03,1.31,.84,1.49];
      b.spawn=b.pace*stagger[(b.count+b.n)%5]+(b.count%5===0?1.39:0);
    }else b.spawn=.12;
  }else if(!live.length&&b.count===20&&!b.ram&&!b.weather.some(q=>!q.end)){
    fordAfter(b);return;
  }
  for(const f of live){
    if(f.state==='back'||f.state==='idle'){f.set('chase');f.aware=true;}
    // Стрелкам и метателям их обычная дистанция позволила бы встать
    // прямо в проёме ворот. Сначала спускаемся с берега в зону боя.
    if(f.x>616){
      if(f.state==='draw'||f.state==='toss')f.set('chase');
      if(f.state==='chase'){
        f.vx=-f.speed;f.face=-1;
        if(f.type==='archer'||f.type==='torcher')f.tossT=f.cool=.37;
      }
    }else if(f.type==='archer'&&f.state==='chase'&&Math.abs(f.x-P.x)>158)f.vx=Math.sign(P.x-f.x)*f.speed;
  }
}
function fordCount(b,w,h){
  if(!b.n)return;
  const compact=w<390||!V.land;
  const x=rn(w*.5),y=V.land?15:62,early=b.clock-b.rankStart<2.1;
  const msg=early&&b.n>1?b.name:(compact?'':'Натиск ')+b.n+' / '+b.limit+'  ·  Павших '+b.slain;
  const k=Math.max(102,textWidth(msg)+16),v=rn(x-k*.5);
  plaque(v,y,k,17);drawText(g,msg,x,y+4,hex('#ffd985'),.5);
  for(let i=0;i<b.limit;i++)northPixel(x-39+8*i,y+15,6,2,i<b.n-1?'#bd7341':i===b.n-1?'#ffe89a':'#5c4532');
}
function fordRear(s,X,Y,w){
  const b=s.battle;
  fordFolk(s,b,X,Y,w);
  if(b?.boat||!b?.active&&G.taken.fordHeld)fordShipDraw(b,X,Y,w);
  if(G.inBoss)for(const f of G.foes)if(f.saga==='siege')siegeRear(f,X,Y,w);
  if(b?.active&&b.ram)fordRamDraw(b.ram,X,Y,w);
}
function fordAction(s,X,Y,w){
  if(!s.battle?.active)return;
  fordFlight(s.battle,X,Y,w);
}

/* Осадный козёл. Станина следует за ободьями, бревно раскачивается
   между двумя цепями, железный оклад и морда — отдельная деталь. */
const RAM_IRON=ramp('#141115 #211e20 #312e31 #51494a #665e5a #94867a #c8bda2 #fff6cf');
function fordFrame(){
  return made('ford-frame',()=>{
    const b=new Buf(122,72),w=HOLM.char,m=RAM_IRON;
    for(const x of [25,95]){
      for(const d of [-1,1]){
        const v=x+d*17;
        brace(b,v,58,x,10,6,x+d);
        for(let i=0;i<5;i++){
          b.line(v-d*5,47+i,v+d,49+i,m[i%2?3:4]);
          b.line(x-2,9+i,x+2,11+i,FORD.rim[i%2?3:5]);
        }
      }
    }
    joist(b,2,119,51,9,47);joist(b,15,106,9,7,25);
    for(const x of [18,31,86,99]){
      b.rect(x,7,5,11,m[2]);b.rect(x,8,2,10,m[4]);b.set(x+2,10,m[6]);
      b.rect(x,50,5,12,m[1]);b.rect(x+1,51,2,10,m[4]);b.set(x+2,52,m[6]);
    }
    for(let i=0;i<=62;i++){
      const n=28+i,v=16+rn(Math.sin(i*.065)*2),h=rn(7+5*Math.sin(i/7)**2);
      b.rect(n,v,1,h,FORD.red[i%11<5?2:3]);b.set(n,v+h-1,FORD.rim[5]);
    }
    b.rect(55,51,11,8,w[1]);b.rect(56,50,9,8,m[4]);b.set(60,54,m[6]);
    return outlined(b).canvas();
  });
}
function fordWheel(){
  return made('ford-wheel',()=>{
    const b=new Buf(33,33),m=RAM_IRON;
    b.ellipse(16,16,15,15,(u,v)=>m[clamp(rn(3.2+(u-v)/11),1,7)]);
    for(let x=2;x<31;x++)for(let y=2;y<31;y++)if(Math.hypot(x-16,y-16)<13)b.d[x+y*33]=0;
    wheelArt(b,16,16,13);
    for(let j=0;j<8;j++){
      const x=rn(16+Math.cos(j*TAU/8)*14),y=rn(16+Math.sin(j*TAU/8)*14);
      b.set(x,y+1,m[1]);b.set(x,y,m[6]);
    }
    b.ellipse(16,16,4,4,m[1]);b.ellipse(16,15,3,3,m[5]);b.rect(15,14,2,3,m[2]);
    return outlined(b).canvas();
  });
}
function fordLog(){
  return made('ford-log',()=>{
    const b=new Buf(156,51),r=HOLM.char,m=RAM_IRON;
    for(let x=26;x<=148;x++){
      const t=(x-26)/121;
      for(let j=-10;j<=9;j++){
        const s=(j+10)/20;
        const k=s<.1?6:s<.3?5:s<.6?4:s<.86?2:1;
        b.set(x,25+j,r[clamp(k+(vnoise(t*9,13*j,31)>.71?-1:0),1,6)]);
      }
    }
    for(const x of [33,52,81,117,138]){
      for(let i=0;i<25;i++){
        const c=i<1?6:i<9?5:i<14?4:i<18?3:2;
        b.rect(x,12+i,6,1,m[1]);b.rect(x+1,12+i,4,1,m[c]);
      }
      for(const v of [18,24,31])b.set(x+2,v,m[6]);
    }
    bearHead(b,27,24,-1,1.08,RAM_IRON,{k:0});
    for(const u of [18,12]){
      b.poly([u,31,u+5,31,u+2,37],m[5]);b.line(u,31,u+2,36,m[7]);
    }
    for(const x of [18,28]){
      b.poly([x-6,14,x-3,3,x+4,11],m[2]);
      b.path([x-5,13,x-3,4,x+2,11],m[5]);
    }
    b.rect(22,21,2,2,FORD.red[7]);b.set(23,21,FORD.rim[7]);
    return outlined(b).canvas();
  });
}
function fordRam(b){
  const has=northR().force.has;
  b.ram={x:730,start:730,t:0,v:0,hit:false,hp:3-Number(has('leiv'))-Number(has('alvis')),
    smash:0,limp:0,cool:0,smashT:0,next:0};
  snd('creak',658);snd('rumble');
  if(has('leiv'))FX.text(627,ground(627)-75,'Штифт вынут',C.gold[2]);
}
function fordRamHead(r){return r.x+Math.sin(r.t*6.28+.47)*9;}
function fordRamDraw(r,X,Y,w){
  if(X(r.x)>w+31||X(r.x)<-164)return;
  const x=X(r.x),left=ground(r.x+42),right=ground(r.x+112),y=Y((left+right)*.5);
  const shake=rn(Math.sin(r.t*15)*r.limp*2),drop=clamp(r.smashT/.8,0,1);
  // При ударе вздрагивает рама. Центры колёс идут по уклону между осями.
  g.save();g.translate(x+77,y-15);g.rotate(Math.atan2(right-left,70)+drop*.13);g.translate(-77,15);
  if(drop>.48)g.globalAlpha=clamp((1-drop)*2,0,1);
  const dy=rn(16*drop)+shake;
  g.drawImage(fordFrame(),17,-70+dy);
  // От пальца под балкой до верхнего края обруча — 20 пикселей.
  const x1=rn(fordRamHead(r)-r.x),rise=rn(20-Math.sqrt(400-x1*x1)),log=-53+dy-rise;
  for(const a of [55,119]){
    for(let i=0;i<=5;i++){
      const u=a+rn(x1*i/5),v=dy-61+rn((20-rise)*i/5);
      northPixel(u-2,v,i%2?3:5,5,'#201e20');
      northPixel(u-1,v+1,1,3,i%2?'#8d8275':'#e2cb95');
      northPixel(u+1,v+1,1,2,'#675c54');
    }
  }
  g.drawImage(fordLog(),x1,log);
  for(const i of [0,1]){
    const u=i?112:42;
    g.save();g.translate(u+(i?18:-33)*drop,-15-rn(Math.sin(drop*Math.PI)*(i?24:44)));
    g.rotate((r.x-r.start)/15+(i?1:-1)*drop*3);
    g.drawImage(fordWheel(),-16.5,-16.5);g.restore();
  }
  if(r.hp<=2){
    northLine(x1+36,log+19,x1+43,log+27,'#120d0c',2);
    northLine(x1+43,log+27,x1+39,log+36,'#120d0c',2);
  }
  if(drop<=0){
    glowAt(g,x1+23,log+21,10,'248,119,47',.55);
    if(r.hp===1)northPixel(40,-16,4,2,'#ffb355');
    if(r.limp>.1)glowAt(g,x1+36,log+26,28,'255,221,167',r.limp*.6);
  }
  g.restore();
}
function fordRamDrop(b,r,live,credit){
  if(r.smash)return;
  r.smash=1;shake(4);snd('crack',r.x);snd('hitMail',r.x+32);buzz('hard');
  if(credit){
    b.cracked++;
    for(const f of live)if(!f.dead&&Math.abs(f.x-r.x-63)<86){
      northWound(f,60,{heavy:true,dir:1,w:2.2});
      if(f.dead)b.crushed++;
    }
    FX.text(r.x+47,ground(r.x)-66,'Ось сломана',C.gold[2]);
  }
  for(let i=0;i<28;i++){
    const x=r.x+Math.random()*124;
    part(x,ground(x)-26,rnd(-69,118),rnd(-122,-22),rnd(.35,.8),pick(i%3?HOLM.char:RAM_IRON),{g:422,s:i%5?2:3});
    if(i%7===0&&wetAt(x))plashAt(x,1.55);
  }
}
function fordBreak(x0,x1,y1,w,o,y0,dir,seen){
  if(o.foe||o.soft)return 0;
  const b=northR()?.battle;if(!b?.active)return 0;
  const r=b.ram;
  if(!r||r.smash||seen?.has(r)||r.cool>0)return 0;
  const x=fordRamHead(r),y=ground(r.x+55);
  if(x1<x-2||x0>x+140||y1<y-63||y0>y)return 0;
  seen?.add(r);
  r.hp-=(w>1.49||o.plunge||o.blast?2:1);r.limp=1;r.cool=.15;
  r.v=Math.max(-36,r.v-106);
  FX.sparks(clamp(P.x,x+9,x+129),y-23,dir,12);snd('hitHard',r.x);
  if(r.hp<=0)fordRamDrop(b,r,G.foes.filter(f=>f.waveUnit),true);
  return 1;
}

/* Смоляные стрелы. Место падения остаётся там, куда целились в начале
   залпа. В воде шипят, в сухой земле ещё несколько секунд тлеют. */
function fordRain(b){
  const has=northR().force.has;
  b.rings++;
  if(b.counter&&b.rings%2===0){b.counter--;snd('glint');FX.ring(P.x,P.y-23,65,'#efca75',.43);return;}
  const j=b.n>7?2:1,center=clamp(P.x+clamp(P.vx*.23,-34,34),263+j*31,647-j*31);
  snd('bow',P.x+50,.92);snd('thrust',P.x+22,.82);
  for(let i=-j;i<=j;i++){
    const x=rn(center+i*37),y=wetAt(x)?0:ground(x),delay=(has('raven')?1.77:1.39)+.115*(i+j);
    b.weather.push({x,y,t:0,delay,peak:260+(i+j)*14,end:false});
  }
}
function fordArrowAt(q,t){
  const u=clamp(t/q.delay,0,1);
  return [q.x+104*(1-u),q.y-q.peak*(1-u*u)];
}
function fordArrowStep(b,q,dt){
  if(q.end)return;
  if(q.t>q.delay){
    q.t+=dt;
    if(q.t>q.delay+(q.quench?.53:2.47))q.end=true;
    return;
  }
  q.t+=dt;const [x,y]=fordArrowAt(q,q.t);
  if(!q.hit&&q.t>q.delay*.74&&Math.abs(P.x-x)<10&&y<P.y+3&&y>P.y-43){
    q.hit=true;const k=northDamage('fire',{x:x+23,dmg:14,parry:true,push:67,stam:22});
    if(['block','parry','broken'].includes(k)){
      q.end=true;FX.sparks(x,y,-1,7);
      if(k==='parry'){
        const f=G.foes.find(v=>v.waveUnit&&!v.dead&&v.x>P.x);
        northBolt(null,'fire',x,y,335,-22,46,{friend:true,target:f,ford:true});
      }
      return;
    }
  }
  if(q.t>=q.delay){
    q.quench=wetAt(q.x);
    if(q.quench){ripple(q.x,.64);snd('plash',x,.47);FX.dust(x,4,9,38);}
    else{snd('hitMail',x,.27);FX.embers(x,y-4,9,38);}
  }
}
function fordSiegeStep(b,dt,live){
  for(const q of b.weather)fordArrowStep(b,q,dt);
  b.weather=b.weather.filter(q=>!q.end);
  const r=b.ram;if(!r)return;
  r.t+=dt;r.next-=dt;r.cool-=dt;r.limp=Math.max(0,r.limp-dt*3.1);
  if(r.smash){r.smashT+=dt;if(r.smashT>1)b.ram=null;return;}
  if(r.t<1.22)return;
  r.v=Math.min(128,r.v+dt*176);r.x-=dt*r.v;
  if(r.next<=0){
    r.next=.23;
    const u=r.x+43;
    snd('creak',u,.32);
    if(wetAt(u)){plashAt(u,.89);if(wetAt(u+70))plashAt(u+70,.57);}
    else FX.dust(u,3,7,26);
  }
  const x=fordRamHead(r);
  if(x<=364&&b.wedge){b.wedge=false;fordRamDrop(b,r,live,true);return;}
  if(!r.hit&&x-P.x<19&&x>P.x-48){
    const k=northDamage('rock',{dmg:23,x:x+12,unblock:true,low:true,stam:50,push:162});
    if(k!=='none'||x<P.x-9)r.hit=true;
  }
  if(x<264){
    fordRamDrop(b,r,live,false);
    smite(237,322,-83,0,-1,2,null,{foe:true});
  }
}
function fordFlight(b,X,Y,w){
  if(b.ram&&b.ram.t<1.52){
    const u=clamp(X(b.ram.x),20,w-24),v=Y(-32),c=Math.floor(b.ram.t*6)%2?'#ffc769':'#dc642f';
    for(let i=0;i<2;i++){
      const left=u-i*8;
      northLine(left+4,v-6,left-2,v,'#31151b',4);northLine(left-2,v,left+4,v+6,'#31151b',4);
      northLine(left+4,v-6,left-2,v,c,2);northLine(left-2,v,left+4,v+6,c,2);
    }
  }
  for(const q of b.weather){
    const l=q.t/q.delay,v=Y(q.y),u=X(q.x),wet=l>1&&q.quench;
    const [wx,wy]=fordArrowAt(q,q.t),x=X(wx),y=Y(wy),d=rn(5/(Math.max(.5,l)));
    if(l<1){
      const size=rn(7+5*(1-l));
      const f=Math.sin(11*l);
      g.globalAlpha=.6+.19*f;
      northPixel(u-size,v-3,2*size,3,'#451916');northPixel(u+1-size,v-3,2*size-2,1,'#ffb644');
      g.globalAlpha=1;
      for(const a of [-1,1])northLine(u+a*(size-1),v-4,u+a*size,v-7,'#ffce87');
      glowAt(g,u,v,17,'255,87,31',.5+.15*f);
      if(y< -20)continue;
      for(let j=0;j<5;j++){
        const [px,py]=fordArrowAt(q,q.t-j*.019);
        g.globalAlpha=1-j*.16;
        northPixel(X(px)-1+j%2,Y(py)-5,2+j%2,5,j<2?'#ffcd68':'#da5324');
      }
      g.globalAlpha=1;
    }
    if(wet){
      const a=smooth((q.t-q.delay)/.54);
      for(let j=0;j<4;j++){
        g.globalAlpha=1-a;northPixel(x+Math.sin(j*3+a)*4,y-2-j*3-a*12,2,2,'#dde7d8');
      }
      g.globalAlpha=1;continue;
    }
    if(l>1&&q.t-q.delay>1.92)g.globalAlpha=clamp((q.delay+2.47-q.t)*1.8,0,1);
    northLine(x-1,y,x+d-1,y-20,'#25151a',2);
    northLine(x,y-1,x+d,y-20,'#c49354');
    northLine(x+d-2,y-17,x+d-1,y-21,'#8e3724',2);
    northPixel(x,y,2,2,'#eee2b8');
    if(l<1){glowAt(g,x,y,15,'255,117,43',.64);northPixel(x,y-2,1,3,'#fff0c1');}
    else fireSm.put(x+1,y,q.x,.63);
    g.globalAlpha=1;
  }
}
