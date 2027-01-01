'use strict';
/* Триста против одного. Десять натисков, в каждом войско идёт приливами: пятеро, шестеро, семеро разом.
   Лёгкие падают с одного удара, зато их всегда больше, чем рук. Между приливами — глоток воздуха. */
const FORD_RANKS=[
  // Имя, пятёрка, всего, разом на берегу, залпы, таран, высадка
  ['За первыми щитами','дддкд',24,9,0],
  ['Огненное оперение','дкддл',26,10,7.8],
  ['Волчья голова','шдддд',28,11,0,8],
  ['Лес копий','ккдкш',28,11,0],
  ['Смоляные факелы','дфддк',30,12,0,0],
  ['Нос на отмели','шдтдд',30,12,0,0,1],
  ['Вторая высадка','ддлдд',32,13,7.2,0,1],
  ['Багряные плащи','дтдшд',32,13,0,8],
  ['Последние вёсла','фддшд',34,14,0,0,1],
  ['Личная стража','шкдтд',36,15,7.2,14]
];
const fordSum=n=>FORD_RANKS.slice(0,n).reduce((a,r)=>a+r[2],0);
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
  // Знамя над рогом помнит, сколько натисков уже отбито: третий и шестой.
  const held=!!G.taken.fordHeld,n=held?0:G.taken.fordMark|0,was=fordSum(n);
  s.battle={active:true,ford:true,replay:held,limit:FORD_RANKS.length,
    clock:0,rest:true,next:1.6,n,count:0,size:0,slain:was,total:was,
    attack:4.2,ram:null,cracked:0,crushed:0,
    weather:[],boat:n>=6?7:0,deck:[],bandage:0,rings:0,dive:[],tar:[],tarAt:[],charge:n?rn(BLUE.need*.5):0,
    chant:2,missile:0,arrived:new Set()};
  s.legendT=0;s.line=s.honor=null;
  fordReady(s);hostSkip(s,n);
  snd('fordCall');snd('rumble');AU.music('ford');P.inv=1.65;
  later(1.15,()=>{if(s.battle?.active){snd('hostRoar',P.x+120);s.host.cheer=1;}});
  P.face=1;
  strollTo(FORD.camp,()=>{pSet('move');P.face=1;});
  northBanner('ЗА ПЕРЕПРАВУ',1.92);
  for(const r of RAVENS)if(r.x0<401)r.fright=1;
}
function fordCallRank(b){
  const [name,ranks,size,top,rain,ram,land]=FORD_RANKS[b.n++],s=northR();
  Object.assign(b,{name,size,top,rain,land:!!land,rest:false,count:0,spawn:0,surge:b.n>7?7:b.n>3?6:5,
    ramAt:ram||0,rainAt:rain?b.clock+3.6:0,rankStart:b.clock,
    tarAt:b.n===5?[3,8,14,20,25]:b.n===9?[5,13,21,28]:[],
    set:Array.from({length:size},(_,i)=>ranks[(i+(b.n+1)*Math.floor(i/5))%5])});
  if(b.n===6){b.boat=.001;b.spawn=3;snd('rumble');}
  fordAid(s,b);hostCall(s,b.n);hostVolley(s,b.n===2||b.n===5||b.n>7);
  snd('hostRoar',P.x+130,b.n===1?.5:.8);
  if(b.n>1){snd('hall',625,.58);FX.ring(P.x,P.y-17,30,'#f2df9c',.35);}
}
/* Откуда идёт боец: с ладьи, вплавь под водой за спину героя, через частокол, прыжком с обрыва или шагом через ворота. */
const FORD_WALL=[[691,38],[700,39],[718,45],[738,44],[748,36]];
function fordRoute(b){
  const i=b.count,ship=b.land&&(i%4!==2||b.n===6&&i<6);
  if(ship)return 'ship';
  if(b.n>1&&i%b.surge===b.surge-1&&b.dive.length<2)return 'dive';
  return ['gate','wall','leap','wall','gate'][(i+b.n)%5];
}
function fordSoldier(b,k,live){
  const i=b.count,busy=(x,d)=>live.some(f=>!f.dead&&Math.abs(f.x-x)<d&&Math.abs(f.y-ground(x))<37);
  let way=fordRoute(b);
  // У борта тесно — эти пойдут сушей, толпа не редеет.
  if(way==='ship'&&!(b.n===6&&i<6)&&busy(fordGangway(b,i),23))way=i%2?'wall':'gate';
  // Пловца сначала выдают пузыри за спиной героя, он выйдет сам.
  if(way==='dive'){
    const side=P.x>426?-1:1,x=clamp(P.x+side*rnd(66,98),352,636);
    b.dive.push({x,t:0,k:k==='л'||k==='ф'?'д':k});b.count++;b.total++;return true;
  }
  if(way==='wall'){
    const free=FORD_WALL.filter(([x])=>!live.some(f=>f.leapT!==undefined&&Math.abs(f.x-x)<13)),q=free[(i*3+b.n)%free.length];
    if(q){const u=fordTroop(b,k,q[0]+rnd(-2,2));u.leapT=0;u.top=q[1];u.spot=u.x;u.face=-1;u.alt=u.top;u.sink=30;b.count++;b.total++;return true;}
    way='gate';
  }
  // Головы противника сначала видны за пролётом ворот.
  // В промежутке между двумя бойцами должен помещаться щит.
  const ship=way==='ship',x=ship?fordGangway(b,i):770;
  if(busy(x,ship?23:15))return false;
  const u=fordTroop(b,k,x);
  if(ship){
    // Десант сходит с двух концов борта и спрыгивает в воду.
    u.alt=29;u.vz=37+i%3*17;u.face=Math.sign(P.x-u.x)||1;
    u.vx=u.face*36;u.cool+=.4;u.leapT=9;
    b.deck.push({x,u});
  }else u.leaper=way==='leap';
  b.count++;b.total++;
  return true;
}
/* через верх: руки на брёвнах, колено на кромку, толчок — и вниз, оружием вперёд */
ANIM.fordVault=[[0,pose({ln:8,hy:1,hdx:1,nod:-10,ax:8,ay:-6,wa:-74,bx:11,by:-4,bb:2,f1x:3,f2x:-4})],
  K(.16,{ln:16,hy:3,hdx:2,nod:-6,ax:7,ay:2,wa:-62,bx:11,by:4,bb:3,f1x:5,f2x:-4}),
  K(.34,{ln:27,hy:8,hdx:3,hdy:1,nod:-16,ax:4,ay:10,wa:-40,bx:11,by:12,bb:3,f1x:6,f2x:-5}),
  K(.44,{ln:30,hy:10,hdx:3,hdy:2,nod:-18,ax:-4,ay:6,wa:-96,bx:10,by:13,bb:3,f1x:6,f2x:-6}),
  K(.56,{ln:6,hy:2,hdx:1,nod:2,ax:-5,ay:-14,ab:-4,wa:-118,bx:13,by:-5,bb:2,f1x:8,f1y:-7,f1p:-.3,f2x:-8,f2y:-3,f2p:.5},easeOut),
  K(.9,{ln:14,hy:1,hdx:1,nod:8,ax:-3,ay:-15,ab:-4,wa:-104,bx:12,by:-3,bb:2,f1x:9,f1y:-5,f1p:-.2,f2x:-9,f2y:-4,f2p:.6})];
/* Боец войска. Один лёгкий удар — и он летит в воду. */
function fordTroop(b,k,x){
  const i=b.count,who={д:'soldier',ш:'soldier',к:'spear',л:'bow',ф:'torch',т:'axe'}[k];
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
    const strength=who==='axe'?.84:u.hedge?.42:who==='spear'?.64:.58;
    strike({...a,dmg:a.dmg*strength,fell:a.fell&&!u.hedge,stam:rn(a.stam*.78),dash:a.dash&&[a.dash[0],a.dash[1],a.dash[2]*.74]});
  };
  const c=FORD.red;
  if(u.L.cape||k==='ш')u.L={...u.L,cape:[c[1],c[2],c[3]],capeW:4};
  // Над рядовыми нет ни полосок, ни цифр: счёт идёт на табличке.
  if(k!=='т'&&k!=='ш')Object.defineProperty(u,'bar',{get:()=>0,set(){}});
  u.raised=u.wading=true;u.lying=.62;u.no=b.total;u.hedge=k==='к'&&b.n===4;
  // В прыжке своя поза. Дальние в толпе меняют позу через кадр, а идут так же плавно.
  const draw=u.draw,broken=u.guardBroken;
  u.draw=()=>{
    if(u.leapT!==undefined&&!u.dead&&u.state==='chase'){const p=sample('fordVault',Math.min(u.leapT,.9));p.tuck=true;u.paint(p,'vault');return;}
    if(b.thick&&!u.dead&&u.flash<=0&&u.state==='chase'&&Math.abs(u.x-P.x)>104&&(rn(G.ft*60)+u.no)%2&&u.lastP)return;
    draw.call(u);
  };
  u.guardBroken=a=>{if(!a.blue){broken.call(u,a);return;}u.set('stun');u.stunDur=1.2;};
  const die=u.die;
  u.die=a=>{
    if(u.dead)return;
    die(a);if(b.active)fordSlain(b,u,a);
  };
  return u;
}
/* Павшего уносит ударом, вода гасит его, течение тянет вниз по броду. */
function fordSlain(b,u,a){
  const w=a.w||1,dir=a.dir||-u.face;
  u.back=true;u.face=-dir;u.hitG=false;u.alt=Math.max(.5,u.alt);u.bar=u.sink=0;u.leapT=undefined;delete u.brim;
  u.vx=dir*(84+w*42+rnd(-16,30))*(a.blue?1.5:1);u.vz=86+w*40+rnd(0,40);
  if(!a.blue&&b.charge<BLUE.need&&++b.charge===BLUE.need){
    snd('glint',P.x,.9);snd('blueWake',P.x,.4);FX.ring(P.x,P.y-20,38,'#7fd8ee',.5);b.ready=b.clock;
  }
  const n=b.slain;
  if(n%100===0){
    b.pride=b.clock;snd('win',undefined,.5);snd('hostRoar',P.x+150,.5);
    FX.text(P.x,P.y-70,n===100?'Сотня!':n===200?'Вторая сотня!':'Триста!',C.gold[2]);FX.ring(P.x,P.y-20,46,'#ffe3a0',.5);
  }
}
/* Каждый кадр: пузыри, прыжки с обрыва, всплески, тела на течении. */
function fordBodies(b,dt){
  for(const q of b.dive){
    q.t+=dt;
    if(Math.random()<dt*16)part(q.x+rnd(-7,7),-1,rnd(-6,6),rnd(-26,-8),rnd(.2,.4),pick(WETC),{g:60,wet:true});
    if((q.next=(q.next||0)-dt)<0){q.next=.24;ripple(q.x+rnd(-5,5),.55+q.t*.4);if(Math.abs(q.x-P.x)<220)snd('plash',q.x,.2);}
    if(q.t<1.05)continue;
    q.out=true;const u=fordTroop(b,q.k,q.x);
    u.climb=.72;u.sink=40;u.brim=0;u.cool=.62;u.vx=0;u.face=u.toP();
    plashAt(q.x,2.2);snd('splash',q.x,.7);FX.splash(q.x);
  }
  if(b.dive.length)b.dive=b.dive.filter(q=>!q.out);
  for(const f of G.foes){
    if(!f.fordTroop)continue;
    /* выходит из воды: сперва голова и плечи, ниже кромки не видно */
    if(f.climb>0){
      f.climb-=dt;const k=clamp(f.climb/.72,0,1);f.sink=40*k*k;f.vx*=.6;
      f.brim=lerp(ground(f.x)+3,0,clamp(k*3,0,1));
      if(f.dead||f.climb<=0){f.climb=f.sink=0;delete f.brim;}
      else if(Math.random()<dt*20)part(f.x+rnd(-9,9),-rnd(2,20),rnd(-14,14),rnd(-40,0),rnd(.25,.5),pick(WETC),{g:380,wet:true});
    }
    /* «Лес копий»: стена древков идёт шаг в шаг, колют по очереди */
    if(f.hedge&&!f.dead&&f.leapT===undefined&&f.x<646){
      const d=Math.abs(f.x-P.x);
      if(f.state==='chase'&&d>72&&d<160&&f.cool<.6){f.set('brace');f.face=f.toP();}
      if(f.state==='brace'){
        f.face=f.toP();if(f.t>1.1)f.t=.5;
        const mates=G.foes.filter(o=>o!==f&&o.hedge&&!o.dead);
        if(mates.some(o=>o.state==='atk'&&o.t<.42))f.t=Math.min(f.t,.2);
        if(!mates.some(o=>(o.x-f.x)*f.face>0&&(o.x-f.x)*f.face<17))f.x+=f.face*42*dt;
      }
    }
    /* перелезает через частокол: пока он за брёвнами, видно только то, что выше кромки */
    if(f.leapT!==undefined&&!f.dead){
      f.leapT+=dt;f.cool=Math.max(f.cool,.34);
      if(f.leapT<.46&&f.top){
        f.x=f.spot;f.alt=f.top;f.vz=0;f.vx=0;f.lift=-f.top;f.sink=30*(1-smooth(f.leapT/.36));f.brim=f.sink>.5?ground(f.x)-f.top+1:0;
        if(!f.brim)delete f.brim;if(!f.grip&&f.leapT>.08){f.grip=true;snd('creak',f.x,.5);}
      }else if(f.top){f.top=0;f.sink=0;delete f.brim;f.vz=118;f.flown=true;f.face=-1;snd('jump',f.x,.5);b.deck.push({x:f.x,u:f});}
      else if(f.alt<=0){f.leapT=undefined;f.vx*=.4;f.hy=0;}
    }
    /* разбежался и прыгнул с обрыва */
    if(f.leaper&&!f.dead&&f.x<711&&f.state==='chase'&&!(f.alt>0)){
      f.leaper=false;f.flown=true;f.leapT=.46;f.face=-1;f.vz=232;f.alt=.5;snd('jump',f.x,.5);FX.dust(f.x,5,10,34);b.deck.push({x:f.x,u:f});
    }
    if(f.flown){if(f.alt>0&&!f.dead){f.vx=f.top===0?-118:-168;f.face=-1;}else f.flown=false;}
    /* вода несёт павших вниз по течению */
    if(f.dead&&f.hitG&&f.alt<=0&&wetAt(clamp(f.x,0,LEVEL_W-1)))f.x-=15*dt;
  }
}
/* Смола: бочку разбили выше по течению, чёрное пятно идёт по воде и вспыхивает. Горит всё, что в нём стоит, и свои тоже. */
function fordTar(s,b,dt){
  if(b.tarAt.length&&b.count>=b.tarAt[0]&&!s.line){b.tarAt.shift();b.tar.push({x:664,w:rn(rnd(46,60)),t:0,lit:0,a:0,go:rnd(2.1,2.9)});snd('gurgle',655,.7);snd('crunch',690,.5);}
  for(const q of b.tar){
    q.t+=dt;q.x-=(q.lit?13:lerp(74,30,smooth(q.t/1.4)))*dt;if(q.burst===undefined&&q.t>q.go){q.burst=1;q.lit=.001;snd('flame',q.x,.9);snd('boom',q.x,.35);lamp(q.x,-14,110,'#ff9a48',.5);FX.embers(q.x,-6,10,q.w*.5);if(Math.abs(q.x-P.x)<150)shake(1.4);}
    if(!q.lit)continue;
    q.lit+=dt;const k=tarHeat(q);
    if(Math.random()<dt*q.w*.35*k)part(q.x+rnd(-.5,.5)*q.w,-4,rnd(-10,4),rnd(-64,-22),rnd(.3,.8),pick(C.ember),{g:-24,glow:true,floor:false});
    if((q.a-=dt)<0&&k>.35){
      q.a=.24;for(const f of G.foes)if(f.fordTroop&&!f.dead&&!(f.alt>6)&&Math.abs(f.x-q.x)<q.w*.5+3)ignite(f,1.5);
      if(Math.abs(P.x-q.x)<q.w*.5+1&&P.y>-15&&(q.bite??-1)<b.clock){const r=strikePlayer({dmg:7,stam:0,x:q.x,push:0,unblock:true,parry:false,hot:true});if(r==='hit'||r==='broken')q.bite=b.clock+.8;}
    }
  }
  if(b.tar.length)b.tar=b.tar.filter(q=>q.lit<6.4&&q.x>344);
}
const tarHeat=q=>q.lit?smooth(q.lit/.3)*(1-smooth((q.lit-5)/1.3))*(1-smooth((372-q.x)/26)):0;
/* огонь стоит в два ряда: за бойцами и перед ними; под ним чернеет пятно, в воде дрожит отблеск */
function tarDraw(b,X,Y,w,near){
  for(const q of b.tar||[]){
    const x=X(q.x),y=Y(0),h=q.w*.5*smooth(q.t/.9),k=tarHeat(q);if(x<-60||x>w+60)continue;
    if(!near){
      for(let j=0;j<5;j++){const r=rn(h*[.72,.94,1,.88,.6][j]+Math.sin(G.t*1.9+j*1.3)*1.4);northPixel(x-r,y+j,2*r,1,j===1?'#1d1620':'#0b0a0d');}
      const z=rn(Math.sin(G.t*.9+q.w)*h*.4);northPixel(x+z-5,y+2,9,1,'#3c2a44');northPixel(x+z+6,y+3,5,1,'#24404a');
      if(k>0){g.globalCompositeOperation='lighter';for(let i=-2;i<3;i++){const u=x+i*h*.4,v=8+rn(6*(.5+.5*Math.sin(G.t*7+i*2)));g.globalAlpha=.16*k;northPixel(rn(u)-2,y+6,4,v,'#ff8a34');}g.globalAlpha=1;g.globalCompositeOperation='source-over';
        addLight(q.x,-16,84,'#ff9040',1.05*k*(.94+.06*Math.sin(G.t*23+q.w)),.3);if(q.w>50)addLight(q.x-q.w*.35,-10,48,'#ff7a30',.6*k,.16);}
    }
    if(k>.04){const n=Math.ceil(q.w/10);for(let i=0;i<n;i++)if(i%2===(near?1:0)){const u=(i+.5)/n*2-1,e=k*(1-.45*u*u)*(.78+.22*Math.sin(G.t*3.1+i*2.2));(Math.abs(u)<.55?fireMid:fireSm).put(x+u*h*.94,y+(near?4:1),i*1.7+q.w,clamp(e,.2,1));}}
  }
}
function fordAfter(b){
  b.rest=true;b.next=2.2;
  const s0=northR(),medics=s0.force.healers.length;
  P.hp=P.chip=Math.min(P.hp+maxHp()*(.13+.018*medics),maxHp());P.st=maxSt();
  if(b.n%3===0)P.flasks=Math.min(flaskMax(),P.flasks+1);
  FX.ring(P.x,P.y-19,32,'#d7e9ae',.36);snd('heal',P.x,.56);
  const T=G.taken;
  if(b.n!==b.limit){
    if(!T.fordHeld&&b.n%3===0&&b.n>(T.fordMark|0)){
      T.fordMark=b.n;saveGame();snd('rally');
      FX.text(P.x,P.y-64,'Знамя запомнит этот натиск',C.gold[2]);
    }
    return;
  }
  b.active=false;b.dive=[];b.tar=[];
  if(!T.fordHeld){T.fordHeld=1;gain('embers',820);}
  delete T.fordMark;
  T.fordCount=b.slain;
  T.fordLads=[...b.arrived];T.fordSiege=b.cracked;T.fordRouted=b.crushed;
  northBanner('БРОД УДЕРЖАН',3);
  b.ram=null;b.weather=[];
  snd('win');AU.music('calm');saveGame();
  G.slow=Math.max(G.slow,.7);
  later(1.5,()=>{if(LAND.runtime===s0&&P.state!=='die'&&!G.inBoss)blueHonor(s0);});
}
function fordClash(b,dt){
  const s=northR(),live=G.foes.filter(f=>f.waveUnit&&!f.dead);
  b.clock+=dt;b.next-=dt;
  if(b.boat>0)fordLand(b,dt);
  fordSiegeStep(b,dt,live);
  fordFriendStep(s,b,dt,live);
  fordBodies(b,dt);fordTar(s,b,dt);b.thick=live.length>6;
  if(b.rest){if(b.next<=0&&P.state!=='stroll')fordCallRank(b);return;}
  if(b.ramAt&&b.count>=b.ramAt){b.ramAt=0;fordRam(b);}
  if(b.rainAt&&b.clock>=b.rainAt&&!b.ram&&!s.line&&b.count<b.size-2){
    fordRain(b);b.rainAt=b.clock+b.rain;
  }
  for(const t of b.deck){
    if(t.u.dead)t.out=true;
    else if(t.u.alt<=0){plashAt(t.u.x,1.8);snd('splash',t.u.x,.48);t.out=true;}
  }
  b.deck=b.deck.filter(t=>!t.out);
  // Прилив: бойцы идут почти плечом к плечу, следующий поднимается, когда этот поредел.
  const fresh=b.count%b.surge===0,near=live.length+b.dive.length;
  if(b.count<b.size&&(b.spawn-=dt)<=0&&!s.line&&near<(fresh?b.top-b.surge+1:b.top)){
    if(fordSoldier(b,b.set[b.count],live))b.spawn=b.count%b.surge?rnd(.12,.3):lerp(1.15,.7,(b.n-1)/9);
    else b.spawn=.07;
  }else if(!live.length&&!b.dive.length&&b.count===b.size&&!b.ram&&!s.line&&!b.weather.some(q=>!q.end)){
    fordAfter(b);return;
  }
  for(const f of live){
    if(f.state==='back'||f.state==='idle'){f.set('chase');f.aware=true;}
    if(f.leapT!==undefined)continue;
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
  const x=rn(w*.5),y=Math.max(V.land?15:62,hudH()+(V.land?0:5)),early=b.clock-b.rankStart<2.1;
  const msg=early?b.name:(compact?'':'Натиск ')+b.n+' / '+b.limit+'  ·  Павших '+b.slain;
  const k=Math.max(102,textWidth(msg)+16),v=rn(x-k*.5),proud=clamp(1-(b.clock-(b.pride??-9))/1.6,0,1);
  plaque(v,y,k,17);if(proud>0)glowAt(g,x,y+8,46,'255,206,110',proud*.5);
  drawText(g,msg,x,y+4,proud>0?hex('#fff3cf'):hex('#ffd985'),.5);
  for(let i=0;i<b.limit;i++)northPixel(x-39+8*i,y+15,6,2,i<b.n-1?'#bd7341':i===b.n-1?'#ffe89a':'#5c4532');
  blueGauge(b,v-19,y);
}
function fordRear(s,X,Y,w){
  const b=s.battle;
  fordFolk(s,b,X,Y,w);
  if(b?.boat||!b?.active&&G.taken.fordHeld)fordShipDraw(b,X,Y,w);
  if(G.inBoss)for(const f of G.foes)if(f.saga==='siege')siegeRear(f,X,Y,w);
  if(b?.active&&b.ram)fordRamDraw(b.ram,X,Y,w);
  if(b?.active)tarDraw(b,X,Y,w,false);
}
function fordAction(s,X,Y,w){
  if(!s.battle?.active)return;
  tarDraw(s.battle,X,Y,w,true);fordFlight(s.battle,X,Y,w);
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
